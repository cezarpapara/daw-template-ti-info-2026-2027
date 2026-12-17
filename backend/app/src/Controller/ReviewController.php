<?php
// Controller REST pentru recenzii: citire, adăugare, modificare, ștergere (CRUD) prin HTTP + JSON.

namespace App\Controller;

use App\Entity\Review;                                   // entitatea făcută la Lab 7
use App\Repository\ProductRepository;                    // citește produse din baza de date
use App\Repository\ReviewRepository;                     // citește recenzii din baza de date
use Doctrine\ORM\EntityManagerInterface;                 // "managerul" care SALVEAZĂ în baza de date
use OpenApi\Attributes as OA;                            // atribute pentru documentația Swagger
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException; // eroare aruncată când JSON-ul primit e stricat
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface; // "validatorul" care verifică regulile #[Assert]

#[OA\Tag(name: 'Reviews')]                              // în Swagger, rutele apar grupate sub "Reviews"
final class ReviewController extends AbstractController
{
    // Constantă = valoare fixă; exemplul de JSON afișat în Swagger la POST și PUT.
    private const EXAMPLE = ['author' => 'Ana Popescu', 'rating' => 5,
        'comment' => 'Recomand!', 'productId' => 1];

    // Constructorul primește de la Symfony tot ce are nevoie controllerul ("injectare de dependențe").
    // "private ..." în parametri declară și creează automat proprietatea ($this->em, $this->reviews, $this->products).
    public function __construct(
        private EntityManagerInterface $em,
        private ReviewRepository $reviews,
        private ProductRepository $products,
                private ValidatorInterface $validator,   // Symfony ni-l oferă singur (injectare de dependențe)
    ) {
    }

    // ───── CITIRE ─────

    // GET /api/reviews = lista tuturor recenziilor
    #[Route('/api/reviews', methods: ['GET'])]
    public function list(): JsonResponse
    {
        // findBy(criterii, ordonare): [] = fără filtru (toate); sortate descrescător după dată
        $items = $this->reviews->findBy([], ['createdAt' => 'DESC']);
        // array_map aplică toArray() fiecărei recenzii; $this->json() transformă tabloul în JSON (cod 200)
        return $this->json(array_map(fn (Review $r) => $r->toArray(), $items));
    }

    // GET /api/reviews/7 = o singură recenzie. {id<\d+>} = id-ul trebuie să conțină doar cifre.
    #[Route('/api/reviews/{id<\d+>}', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $review = $this->reviews->find($id);   // caută după cheia primară; întoarce null dacă nu există
        if (!$review) {                        // nu s-a găsit
            return $this->json(['error' => 'Recenzia nu există.'], 404);
        }
        return $this->json($review->toArray());
    }

    // GET /api/products/3/reviews = recenziile unui produs
    #[Route('/api/products/{id<\d+>}/reviews', methods: ['GET'])]
    public function byProduct(int $id): JsonResponse
    {
        $product = $this->products->find($id);
        if (!$product) {
            return $this->json(['error' => 'Produsul nu există.'], 404);
        }
        // filtrăm după produs: câmpul 'product' trebuie să fie produsul găsit
        $items = $this->reviews->findBy(['product' => $product], ['createdAt' => 'DESC']);
        return $this->json(array_map(fn (Review $r) => $r->toArray(), $items));
    }

    // GET /api/products/3/rating = numărul de recenzii și nota medie (exercițiul 2)
    #[Route('/api/products/{id<\d+>}/rating', methods: ['GET'])]
    public function rating(int $id): JsonResponse
    {
        $product = $this->products->find($id);
        if (!$product) {
            return $this->json(['error' => 'Produsul nu există.'], 404);
        }
        $items = $this->reviews->findBy(['product' => $product]);
        $count = count($items);                                  // câte recenzii are produsul
        // extragem nota fiecărei recenzii cu array_map și le adunăm cu array_sum
        $sum = array_sum(array_map(fn (Review $r) => $r->getRating(), $items));
        // dacă nu există recenzii, evităm împărțirea la zero și întoarcem null
        $average = $count > 0 ? round($sum / $count, 2) : null;
        return $this->json(['productId' => $id, 'count' => $count, 'average' => $average]);
    }

    // ───── SCRIERE ─────

    // POST /api/reviews = creează o recenzie; datele vin în corpul cererii, ca JSON
    #[Route('/api/reviews', methods: ['POST'])]
    #[OA\RequestBody(content: new OA\JsonContent(example: self::EXAMPLE))] // exemplul de corp din Swagger
    public function create(Request $request): JsonResponse
    {
        $review = new Review();                          // obiect nou, încă nesalvat
        $errors = $this->fill($review, $request);        // verifică datele și le pune în obiect
        if ($errors) {                                   // dacă există erori (tablou nevid)
            return $this->json(['errors' => $errors], 400); // 400 = cerere greșită
        }
        $this->em->persist($review);                     // spune: "acest obiect nou trebuie salvat"
        $this->em->flush();                              // trimite efectiv INSERT la PostgreSQL
        return $this->json($review->toArray(), 201);     // 201 = Created
    }

    // PUT /api/reviews/7 = ÎNLOCUIEȘTE toate câmpurile recenziei 7
    #[Route('/api/reviews/{id<\d+>}', methods: ['PUT'])]
    #[OA\RequestBody(content: new OA\JsonContent(example: self::EXAMPLE))]
    public function update(int $id, Request $request): JsonResponse
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], 404);
        }
        $errors = $this->fill($review, $request);
        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }
        // fără persist: obiectul vine din baza de date, deci Doctrine îi urmărește modificările;
        // flush trimite UPDATE
        $this->em->flush();
        return $this->json($review->toArray());          // cod implicit 200
    }

    // DELETE /api/reviews/7 = șterge recenzia 7
    #[Route('/api/reviews/{id<\d+>}', methods: ['DELETE'])]
    public function delete(int $id): Response
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], 404);
        }
        $this->em->remove($review);                      // marchează obiectul pentru ștergere
        $this->em->flush();                              // trimite DELETE la PostgreSQL
        return new Response(null, 204);                  // 204 = No Content: reușit, fără corp de răspuns
    }    // ───── VALIDAREA (folosită de POST și PUT) ─────

    // Completează recenzia din JSON și o validează cu Symfony Validator; întoarce erorile (câmp => mesaj).
    private function fill(Review $review, Request $request): array
    {
        try {
            $data = $request->toArray();           // citește corpul cererii ca JSON
        } catch (JsonException) {                  // JSON stricat sau gol
            return ['body' => 'Corpul cererii trebuie să fie un obiect JSON valid.'];
        }

        // Pregătim valorile. Regulile NU mai sunt verificate aici, ci pe entitate (#[Assert...]).
        $author = is_string($data['author'] ?? null) ? trim($data['author']) : '';
        $comment = is_string($data['comment'] ?? null) ? trim($data['comment']) : '';
        $rating = is_int($data['rating'] ?? null) ? $data['rating'] : 0; // 0 = valoare invalidă (nota minimă e 1)

        // Punem valorile în obiect; un productId inexistent face ca find() să întoarcă null => regula NotNull dă eroare
        $review->setAuthor($author)
            ->setRating($rating)
            ->setComment($comment === '' ? null : $comment)
            ->setProduct($this->products->find((int) ($data['productId'] ?? 0)));

        $errors = [];                              // aici strângem erorile
        // validate() verifică obiectul după toate atributele #[Assert...] și întoarce lista de încălcări
        foreach ($this->validator->validate($review) as $violation) {
            // getPropertyPath() = numele câmpului (ex. 'author'); getMessage() = mesajul nostru în română
            $errors[$violation->getPropertyPath()] = $violation->getMessage();
        }
        return $errors;                            // gol = totul valid
    }
}// ───── VALIDAREA (folosită de POST și PUT) ─────

    // Verifică JSON-ul primit și completează recenzia. Întoarce un tablou de erori (câmp => mesaj); gol = totul ok.
    private function fill(Review $review, Request $request): array
    {
        try {
            $data = $request->toArray();                 // citește corpul cererii ca JSON și îl face tablou PHP
        } catch (JsonException) {                        // JSON stricat sau gol
            return ['body' => 'Corpul cererii trebuie să fie un obiect JSON valid.'];
        }

        $errors = [];                                    // aici strângem erorile

        // ?? null = dacă cheia lipsește, folosește null; is_string verifică tipul; trim taie spațiile de la capete
        $author = is_string($data['author'] ?? null) ? trim($data['author']) : '';
        // mb_strlen numără corect caracterele cu diacritice
        if ($author === '' || mb_strlen($author) > 100) {
            $errors['author'] = 'Autorul este obligatoriu (cel mult 100 de caractere).';
        }

        $rating = $data['rating'] ?? null;
        // is_int: trebuie să fie număr întreg, nu text ("4" ar fi text) și între 1 și 5
        if (!is_int($rating) || $rating < 1 || $rating > 5) {
            $errors['rating'] = 'Nota trebuie să fie un număr întreg între 1 și 5.';
        }

        // (int) transformă în număr; dacă productId lipsește, folosim 0 (care nu există)
        $product = $this->products->find((int) ($data['productId'] ?? 0));
        if (!$product) {
            $errors['productId'] = 'Produsul indicat nu există.';
        }

        if ($errors) {                                   // dacă am găsit erori, ne oprim aici
            return $errors;
        }

        $comment = is_string($data['comment'] ?? null) ? trim($data['comment']) : '';
        // înlănțuim setter-ele; comentariul gol devine null (în baza de date)
        $review->setAuthor($author)
            ->setRating($rating)
            ->setComment($comment === '' ? null : $comment)
            ->setProduct($product);

        return [];                                       // fără erori
    }
}