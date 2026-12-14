<?php

namespace App\Controller;

use App\Entity\Project;
use App\Entity\Task;
use App\Repository\ProjectRepository;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Toate rutele din acest controller incep cu /api/projects.
// Utilizatorul logat vine din $request->attributes->get('user') (pus acolo de ApiTokenSubscriber),
// iar fiecare interogare cauta DOAR proiectele lui (owner = utilizatorul logat).
#[Route('/api/projects')]
#[OA\Tag(name: 'Proiecte')]
class ProjectController extends AbstractController
{
    // GET /api/projects -> lista proiectelor (cu numarul de sarcini si progresul)
    #[Route('', name: 'project_list', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Lista proiectelor')]
    public function list(Request $request, ProjectRepository $projectRepository): JsonResponse
    {
        $projects = $projectRepository->findAllWithTasks($request->attributes->get('user'));

        return $this->json(array_map(fn (Project $project) => $project->toArray(), $projects));
    }

    // GET /api/projects/3 -> un proiect, impreuna cu sarcinile lui
    #[Route('/{id}', name: 'project_show', methods: ['GET'], requirements: ['id' => '\d+'])]
    #[OA\Response(response: 200, description: 'Proiectul cerut, cu sarcinile lui')]
    #[OA\Response(response: 404, description: 'Proiectul nu exista')]
    public function show(int $id, Request $request, ProjectRepository $projectRepository): JsonResponse
    {
        // findOneBy cu id SI owner: proiectul altui utilizator este tratat ca inexistent (404)
        $project = $projectRepository->findOneBy(['id' => $id, 'owner' => $request->attributes->get('user')]);
        if ($project === null) {
            return $this->json(['error' => 'Proiectul nu exista.'], Response::HTTP_NOT_FOUND);
        }

        $data = $project->toArray();
        $data['tasks'] = array_map(fn (Task $task) => $task->toArray(), $project->getTasks()->toArray());

        return $this->json($data);
    }

    // POST /api/projects -> adauga un proiect nou
    #[Route('', name: 'project_create', methods: ['POST'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name'],
            properties: [
                new OA\Property(property: 'name', type: 'string', example: 'Licenta'),
                new OA\Property(property: 'description', type: 'string', example: 'Tot ce tine de lucrarea de licenta'),
            ]
        )
    )]
    #[OA\Response(response: 201, description: 'Proiectul a fost creat')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    public function create(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $project = new Project();
        $project->setOwner($request->attributes->get('user')); // proiectul apartine celui logat

        $error = $this->applyData($project, $request);
        if ($error !== null) {
            return $this->json(['error' => $error], Response::HTTP_BAD_REQUEST);
        }

        $entityManager->persist($project); // pregateste salvarea
        $entityManager->flush();           // executa INSERT in baza de date

        return $this->json($project->toArray(), Response::HTTP_CREATED);
    }

    // PUT /api/projects/3 -> modifica un proiect existent
    #[Route('/{id}', name: 'project_update', methods: ['PUT'], requirements: ['id' => '\d+'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name'],
            properties: [
                new OA\Property(property: 'name', type: 'string', example: 'Licenta 2027'),
                new OA\Property(property: 'description', type: 'string', example: 'Descriere noua'),
            ]
        )
    )]
    #[OA\Response(response: 200, description: 'Proiectul a fost modificat')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    #[OA\Response(response: 404, description: 'Proiectul nu exista')]
    public function update(
        int $id,
        Request $request,
        ProjectRepository $projectRepository,
        EntityManagerInterface $entityManager,
    ): JsonResponse {
        $project = $projectRepository->findOneBy(['id' => $id, 'owner' => $request->attributes->get('user')]);
        if ($project === null) {
            return $this->json(['error' => 'Proiectul nu exista.'], Response::HTTP_NOT_FOUND);
        }

        $error = $this->applyData($project, $request);
        if ($error !== null) {
            return $this->json(['error' => $error], Response::HTTP_BAD_REQUEST);
        }

        $entityManager->flush(); // executa UPDATE (entitatea este deja cunoscuta de Doctrine)

        return $this->json($project->toArray());
    }

    // DELETE /api/projects/3 -> sterge proiectul si toate sarcinile lui
    #[Route('/{id}', name: 'project_delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    #[OA\Response(response: 204, description: 'Proiectul a fost sters')]
    #[OA\Response(response: 404, description: 'Proiectul nu exista')]
    public function delete(int $id, Request $request, ProjectRepository $projectRepository, EntityManagerInterface $entityManager): Response
    {
        $project = $projectRepository->findOneBy(['id' => $id, 'owner' => $request->attributes->get('user')]);
        if ($project === null) {
            return $this->json(['error' => 'Proiectul nu exista.'], Response::HTTP_NOT_FOUND);
        }

        $entityManager->remove($project);
        $entityManager->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    // Citeste JSON-ul trimis de frontend, il valideaza si completeaza proiectul.
    // Intoarce un mesaj de eroare sau null daca datele sunt corecte.
    private function applyData(Project $project, Request $request): ?string
    {
        $data = json_decode($request->getContent(), true) ?? [];

        $name = trim((string) ($data['name'] ?? ''));
        if ($name === '') {
            return 'Numele proiectului este obligatoriu.';
        }
        if (mb_strlen($name) > 100) {
            return 'Numele proiectului poate avea cel mult 100 de caractere.';
        }

        $project->setName($name);
        $project->setDescription(trim((string) ($data['description'] ?? '')) ?: null);

        return null;
    }
}
