import { User } from "./user.model";

export interface UpdateUserInfoResponse {
    user: User;
    token: string;
    error: string | null;
}