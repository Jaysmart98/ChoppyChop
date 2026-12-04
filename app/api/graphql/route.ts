import { ApolloServer } from "@apollo/server";
import { startServerAndCreateNextHandler } from "@as-integrations/next";
import { typeDefs, resolvers } from "@/shared/graphql/schema";
import connect from "@/shared/database/db.connect";
import { verifyToken } from "@/shared/lib/auth"; // Ensure this matches your project structure
import { NextRequest } from "next/server";

const dbConnectPromise = connect();

interface Context {
  user?: any;
}

const server = new ApolloServer({
  typeDefs,
  resolvers: resolvers as unknown as NonNullable<
    ConstructorParameters<typeof ApolloServer>[0]["resolvers"]
  >,
});

const handler = startServerAndCreateNextHandler<NextRequest>(server, {
  context: async (req): Promise<Context> => {
    await dbConnectPromise;

    const cookieHeader = req.headers.get("cookie");
    if (!cookieHeader) return {};

    const token = cookieHeader
      .split(";")
      .find((c) => c.trim().startsWith("auth_token="))
      ?.split("=")[1]
      ?.trim();

    if (!token) return {};
    try {
      const verifiedUser = await verifyToken(token);
    
      if (!verifiedUser || !verifiedUser.id || !verifiedUser.role) {
        return {};
      }
    
      return {
        user: {
          id: verifiedUser.id,
          role: verifiedUser.role,
        },
      };
    } catch (error) {
      console.error("GraphQL Context Auth Error:", error);
      return {};
    }
  },
});

export async function GET(req: NextRequest) {
  return handler(req);
}

export async function POST(req: NextRequest) {
  return handler(req);
}