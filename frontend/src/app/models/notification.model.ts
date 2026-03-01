import { User } from "./user.model";

export interface Notification {
    id: number;
    type: string;
    actor: User
    isRead: boolean;
    referenceId: number;
    createdAt: Date;
    status: 'UNREAD' | 'READ';
}