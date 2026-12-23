export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  isAdmin: boolean;
  role: "admin" | "manager";
  refreshToken: string | null;
}

export type RegisterUserInput = Pick<IUser, "username" | "email" | "password">;
export type LoginUserInput = Pick<IUser, "email" | "password">;

export type AuthResult = {
  user: {
    id: string;
    username: string;
    email: string;
    role: IUser["role"];
    isAdmin: boolean;
  };
  token: string;
  refreshToken: string;
};
