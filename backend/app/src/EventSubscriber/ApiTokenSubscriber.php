<?php

namespace App\EventSubscriber;

use App\Repository\UserRepository;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * "Paznicul" API-ului: ruleaza la FIECARE cerere, inainte de controller.
 *
 * 1. Daca adresa este publica (login, inregistrare, health, documentatie) -> lasa cererea sa treaca.
 * 2. Altfel citeste header-ul "Authorization: Bearer <token>".
 * 3. Cauta in baza de date utilizatorul care are acest token.
 *    - nu exista -> raspunde direct cu 401 (controller-ul nici nu mai ruleaza);
 *    - exista    -> il pune in $request->attributes['user'], de unde il iau controller-ele.
 */
class ApiTokenSubscriber implements EventSubscriberInterface
{
    // Adresele care merg fara login
    private const PUBLIC_PATHS = ['/api/login', '/api/register', '/api/health'];

    public function __construct(private UserRepository $userRepository)
    {
    }

    // Spunem lui Symfony la ce eveniment vrem sa fim anuntati: kernel.request = o cerere noua
    public static function getSubscribedEvents(): array
    {
        return [KernelEvents::REQUEST => 'onKernelRequest'];
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        $request = $event->getRequest();
        $path = $request->getPathInfo();

        $isPublic = !str_starts_with($path, '/api/')       // ex: "/" (redirect catre documentatie)
            || in_array($path, self::PUBLIC_PATHS, true)
            || str_starts_with($path, '/api/doc')           // documentatia Swagger
            || $request->isMethod('OPTIONS');               // cererile CORS "preflight" ale browserului
        if ($isPublic) {
            return;
        }

        // Header-ul are forma: "Authorization: Bearer 3f9a...c2"
        $header = (string) $request->headers->get('Authorization', '');
        $token = str_starts_with($header, 'Bearer ') ? substr($header, 7) : '';

        $user = $token !== '' ? $this->userRepository->findOneBy(['apiToken' => $token]) : null;

        if ($user === null) {
            // 401 Unauthorized = "nu stiu cine esti". Setarea unui raspuns aici opreste cererea.
            $event->setResponse(new JsonResponse(
                ['error' => 'Trebuie sa fiti autentificat.'],
                Response::HTTP_UNAUTHORIZED,
            ));

            return;
        }

        // Utilizatorul logat, disponibil in controller prin $request->attributes->get('user')
        $request->attributes->set('user', $user);
    }
}
