import { User } from "@prisma/client";

export const transformUser = (user: User) => ({
    id: user.id,
    email: user.email
});
