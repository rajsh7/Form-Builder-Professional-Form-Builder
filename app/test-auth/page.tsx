import { auth, currentUser } from "@clerk/nextjs/server";

export default async function TestAuthPage() {
  const { userId } = await auth(); // ✅ FIXED: added 'await'
  const user = await currentUser();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Auth Test</h1>
      <div className="space-y-2">
        <p><strong>User ID:</strong> {userId || "Not authenticated"}</p>
        <p><strong>Email:</strong> {user?.emailAddresses?.[0]?.emailAddress || "N/A"}</p>
        <p><strong>Name:</strong> {user?.firstName} {user?.lastName}</p>
        <p><strong>Clerk Keys Set:</strong> {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? "✅ Yes" : "❌ No"}</p>
      </div>
    </div>
  );
}
