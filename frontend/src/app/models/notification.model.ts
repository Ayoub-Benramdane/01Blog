import { User } from "./user.model";

export interface Notification {
    id: number;
    type: string;
    actor: User;
    referenceId: number;
    createdAt: Date;
    status: 'UNREAD' | 'READ';
}