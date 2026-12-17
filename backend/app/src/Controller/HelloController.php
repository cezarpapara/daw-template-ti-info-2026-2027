<?php
// ↑ Obligatoriu prima linie: anunță serverul că de aici începe cod PHP.

// namespace = "adresa" clasei în proiect (un fel de folder logic); Symfony o găsește după ea.
namespace App\Controller;

// use = aducem în fișier clase scrise în altă parte (ca #include în C++).
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController; // clasa de bază pentru controllere; ne dă $this->json()
use Symfony\Component\HttpFoundation\JsonResponse;               // tipul "răspuns JSON"
use Symfony\Component\HttpFoundation\Request;                    // reprezintă cererea primită (adresa, parametrii ?a=...)
use Symfony\Component\HttpFoundation\Response;                   // conține coduri de stare, de ex. HTTP_BAD_REQUEST = 400
use Symfony\Component\Routing\Attribute\Route;                   // atributul #[Route], care leagă o adresă de o funcție

// Clasa controller. Numele ei trebuie să fie identic cu numele fișierului.
// "extends" = moștenește din AbstractController (ca în C++); "final" = nimeni nu mai moștenește din ea.
final class HelloController extends AbstractController
{
    // #[Route(...)] arată ca un comentariu, dar în PHP 8 este un "atribut": leagă adresa de funcția de sub el.
    //   '/api/hello/{name}'  = adresa; {name} e partea variabilă și ajunge în variabila $name
    //   name: 'api_hello'    = numele intern al rutei (îl vezi cu debug:router)
    //   methods: ['GET']     = acceptă doar cereri GET (cele făcute scriind adresa în browser)
    //   requirements         = (ex. 2) {name} poate conține doar litere; altfel ruta nu se potrivește
    #[Route('/api/hello/{name}', name: 'api_hello', methods: ['GET'], requirements: ['name' => '[A-Za-z]+'])]
    public function hello(string $name): JsonResponse // public = poate fi apelată din exterior; primește textul $name; întoarce JSON
    {
        // $this->json([...]) transformă un tablou PHP în JSON ('cheie' => valoare)
        // și setează antetul Content-Type: application/json. Codul de stare implicit este 200.
        // În ghilimele duble, PHP înlocuiește $name cu valoarea lui.
        return $this->json(['message' => "Salut, $name!"]);
    }

    #[Route('/api/time', name: 'api_time', methods: ['GET'])]
    public function time(): JsonResponse // nu are parametri în adresă
    {
        $now = new \DateTimeImmutable(); // creează un obiect cu data și ora serverului ("new" ca în C++; \ = clasă din PHP însuși)
        return $this->json([
            'date' => $now->format('Y-m-d'),               // -> apelează o metodă a obiectului (ca în C++); Y-m-d = an-lună-zi
            'time' => $now->format('H:i:s'),               // ore:minute:secunde
            'timezone' => $now->getTimezone()->getName(),  // numele fusului orar al serverului (de obicei UTC)
        ]);
    }

    #[Route('/api/numbers', name: 'api_numbers', methods: ['GET'])]
    public function numbers(Request $request): JsonResponse // Symfony ne dă singur cererea în $request
    {
        // Citim parametrul ?n=... din adresă; dacă lipsește, folosim 5.
        // filter_var(..., FILTER_VALIDATE_INT, ...) întoarce numărul dacă textul e un întreg între 1 și 100, altfel false.
        $n = filter_var($request->query->get('n', 5), FILTER_VALIDATE_INT, [
            'options' => ['min_range' => 1, 'max_range' => 100],
        ]);

        // Nu avem încredere în datele de la client: dacă n e invalid, răspundem cu eroare 400 și ieșim din funcție.
        if ($n === false) {
            return $this->json(
                ['error' => 'n trebuie să fie un număr întreg între 1 și 100.'], // mesajul pentru client
                Response::HTTP_BAD_REQUEST                                      // codul de stare 400
            );
        }

        // range(1,$n) face [1..n]; array_filter păstrează doar elementele pentru care funcția întoarce true (numerele pare: x % 2 == 0);
        // array_values renumerotează cheile de la 0, altfel JSON-ul ar deveni obiect, nu listă.
        $numbers = array_values(array_filter(range(1, $n), fn (int $x) => $x % 2 === 0));

        return $this->json([
            'n' => $n,
            'numbers' => $numbers,
            'sum' => array_sum($numbers),                      // suma elementelor
            'squares' => array_map(fn (int $x) => $x * $x, $numbers), // array_map aplică funcția fn(x) => x*x fiecărui element
        ]);
    }

    // Exercițiul 1: /api/sum?a=3&b=4
    #[Route('/api/sum', name: 'api_sum', methods: ['GET'])]
    public function sum(Request $request): JsonResponse
    {
        // Dacă a sau b lipsește ori nu e număr întreg, filter_var întoarce false.
        $a = filter_var($request->query->get('a'), FILTER_VALIDATE_INT);
        $b = filter_var($request->query->get('b'), FILTER_VALIDATE_INT);

        // === false verifică exact "false" (un 0 valid nu e confundat cu false).
        if ($a === false || $b === false) {
            return $this->json(
                ['error' => 'a și b trebuie să fie numere întregi.'],
                Response::HTTP_BAD_REQUEST
            );
        }

        return $this->json(['a' => $a, 'b' => $b, 'sum' => $a + $b]);
    }
}