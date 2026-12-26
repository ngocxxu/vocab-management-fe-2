# Media upload

The backend does not receive the file. It signs an upload request, and the browser sends the file straight to Cloudinary.

## Steps

1. The client calls `GET /api/v1/cloudinary/upload-signature`. It can pass a folder, an upload preset and a resource type.
2. Only ADMIN and MEMBER roles may call this route (see [Endpoints and roles](/docs/architecture/backend-endpoints-roles)).
3. The server checks the folder name. It then builds the signed parameters with the Cloudinary API secret.
4. The response holds the signature and the parameters.
5. The browser uploads the file to the Cloudinary upload URL for that resource type.

The code has no server route that receives the file. Older notes that describe `POST /cloudinary/upload` do not match the code.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/media/cloudinary/controllers/cloudinary.controller.ts` | Signature route. |
| `vocab-management-be-2/src/domains/media/cloudinary/services/cloudinary.service.ts` | Builds the signature. |

## Related

- [Backend](/docs/architecture/backend)
- [Endpoints and roles](/docs/architecture/backend-endpoints-roles)
