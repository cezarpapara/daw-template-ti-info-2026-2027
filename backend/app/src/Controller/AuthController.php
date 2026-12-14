<?php

namespace App\Controller;

use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Inregistrare, login, logout si "cine sunt eu"
#[Route('/api')]
#[OA\Tag(name: 'Autentificare')]
class AuthController extends AbstractController
{
    // POST /api/register -> creeaza un cont nou si il logheaza direct
    #[Route('/register', name: 'auth_register', methods: ['POST'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name', 'email', 'password'],
            properties: [
                new OA\Property(property: 'name', type: 'string', example: 'Ana Popescu'),
                new OA\Property(property: 'email', type: 'string', example: 'ana@example.com'),
                new OA\Property(property: 'password', type: 'string', example: 'parola123'),
            ]
        )
    )]
    #[OA\Response(response: 201, description: 'Contul a fost creat; raspunsul contine token-ul')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    #[OA\Response(response: 409, description: 'Exista deja un cont cu acest email')]
    public function register(Request $request, UserRepository $userRepository, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = json_decode($request->getContent(), true) ?? [];
        $name = trim((string) ($data['name'] ?? ''));
        $email = mb_strtolower(trim((string) ($data['email'] ?? '')));
        $password = (string) ($data['password'] ?? '');

        if ($name === '') {
            return $this->json(['error' => 'Numele este obligatoriu.'], Response::HTTP_BAD_REQUEST);
        }
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            return $this->json(['error' => 'Adresa de email nu este valida.'], Response::HTTP_BAD_REQUEST);
        }
        if (mb_strlen($password) < 8) {
            return $this->json(['error' => 'Parola trebuie sa aiba cel putin 8 caractere.'], Response::HTTP_BAD_REQUEST);
        }
        if ($userRepository->findOneBy(['email' => $email]) !== null) {
            return $this->json(['error' => 'Exista deja un cont cu acest email.'], Response::HTTP_CONFLICT);
        }

        $user = new User();
        $user->setName($name);
        $user->setEmail($email);
        // password_hash: transforma parola intr-un hash (bcrypt) cu "sare" aleatoare.
        // In baza de date nu ajunge niciodata parola in clar.
        $user->setPassword(password_hash($password, PASSWORD_DEFAULT));
        $user->setApiToken($this->generateToken());

        $entityManager->persist($user);
        $entityManager->flush();

        return $this->json(['token' => $user->getApiToken(), 'user' => $user->toArray()], Response::HTTP_CREATED);
    }

    // POST /api/login -> verifica email + parola si intoarce un token nou
    #[Route('/login', name: 'auth_login', methods: ['POST'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['email', 'password'],
            properties: [
                new OA\Property(property: 'email', type: 'string', example: 'demo@example.com'),
                new OA\Property(property: 'password', type: 'string', example: 'demo1234'),
            ]
        )
    )]
    #[OA\Response(response: 200, description: 'Login reusit; raspunsul contine token-ul')]
    #[OA\Response(response: 401, description: 'Email sau parola gresita')]
    public function login(Request $request, UserRepository $userRepository, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = json_decode($request->getContent(), true) ?? [];
        $email = mb_strtolower(trim((string) ($data['email'] ?? '')));
        $password = (string) ($data['password'] ?? '');

        $user = $userRepository->findOneBy(['email' => $email]);

        // password_verify compara parola primita cu hash-ul salvat.
        // Acelasi mesaj pentru "email inexistent" si "parola gresita": nu spunem cine are cont.
        if ($user === null || !password_verify($password, $user->getPassword())) {
            return $this->json(['error' => 'Email sau parola gresita.'], Response::HTTP_UNAUTHORIZED);
        }

        $user->setApiToken($this->generateToken());
        $entityManager->flush();

        return $this->json(['token' => $user->getApiToken(), 'user' => $user->toArray()]);
    }

    // GET /api/me -> utilizatorul logat (frontend-ul verifica astfel daca token-ul salvat mai e valid)
    #[Route('/me', name: 'auth_me', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Utilizatorul logat')]
    #[OA\Response(response: 401, description: 'Token lipsa sau invalid')]
    public function me(Request $request): JsonResponse
    {
        /** @var User $user pus aici de ApiTokenSubscriber */
        $user = $request->attributes->get('user');

        return $this->json($user->toArray());
    }

    // POST /api/logout -> sterge token-ul; cel vechi nu mai poate fi folosit
    #[Route('/logout', name: 'auth_logout', methods: ['POST'])]
    #[OA\Response(response: 204, description: 'Delogat')]
    public function logout(Request $request, EntityManagerInterface $entityManager): Response
    {
        /** @var User $user */
        $user = $request->attributes->get('user');
        $user->setApiToken(null);
        $entityManager->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    // 32 de octeti aleatori, scrisi ca 64 de caractere hexazecimale (imposibil de ghicit)
    private function generateToken(): string
    {
        return bin2hex(random_bytes(32));
    }
}
