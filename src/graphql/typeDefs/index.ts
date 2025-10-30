import { postTypeDefs } from "./post.typeDefs";
import { userTypeDefs } from "./user.typeDefs";
import { authTypeDefs } from "./auth.typeDefs";

export const typeDefs = `
  ${userTypeDefs}
  ${postTypeDefs}
  ${authTypeDefs}
`;
