import { mergeTypeDefs, mergeResolvers } from "@graphql-tools/merge";
import type { IResolvers } from "@graphql-tools/utils";

import { userTypeDefs } from "./userTypedef";
import { userResolvers } from "./userResolver";
import { menuTypeDefs } from "./menuTypedef";
import { menuResolvers } from "./menuResolver";

export const typeDefs = mergeTypeDefs([
  userTypeDefs,
  menuTypeDefs,
]);

export const resolvers: IResolvers = mergeResolvers([
  userResolvers,
  menuResolvers,
]);
