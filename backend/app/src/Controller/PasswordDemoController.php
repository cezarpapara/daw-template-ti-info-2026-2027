<?php
// Demonstrație pentru laborator: cum se păstrează o parolă (doar ca hash). Nu rămâne în proiectul final.

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

final class PasswordDemoController extends AbstractController
{
    // POST /api/demo/parola, cu corpul {"password": "parola123"}
    #[Route('/api/demo/parola', methods: ['POST'])]
    public function hash(Request $request): JsonResponse
    {
        // citește "password" din JSON; (string) îl face text; dacă lipsește, folosim '' (text gol)
        $password = (string) ($request->toArray()['password'] ?? '');
        // password_hash calculează hash-ul parolei, cu o "sare" (salt) aleatoare inclusă
        $hash = password_hash($password, PASSWORD_DEFAULT);
        return $this->json([
            'hash' => $hash,                                          // ce s-ar salva în baza de date
            'parolaCorecta' => password_verify($password, $hash),     // parola corectă => true
            'parolaGresita' => password_verify($password . 'x', $hash), // altă parolă => false
        ]);
    }
}