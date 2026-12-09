import { requireAuth } from "@/lib/auth-server";

export async function GET() {
  const session = await requireAuth();

  if (!session) {
    return Response.json(
      {
        error: "Необходимо войти в аккаунт"
      },
      {
        status: 401
      }
    );
  }

  return Response.json({
    authenticated: true,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email
    }
  });
}