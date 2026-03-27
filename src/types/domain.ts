// tipos que vêm do backend (prisma)

export interface User {
    id: number;
    name: string;
    email: string;
    situation: Situation;
    phone: Phone[];
    ra: Ra[];
    createdAt: Date;
    tickets: Ticket[];
    password?: string;
    reset_token?: string;
    reset_token_expires?: Date;
    role: Role;
    ticket_comments: TicketComment[];
    Session: Session[];
}

export interface Phone {
    id: number;
    value: string;
    user: User;
    user_id: number;
}

export interface Ra {
    id: number;
    value: string;
    user: User;
    user_id: number;
    course_id: number;
    course: Course;
    class?: string;
    semester?: number;
    enrollments: Enrollment[]; 
    ticket_as_academic: TicketMessages[];
    ticket_as_student: TicketMessages[];
    meeting_as_student: Meeting[];
    meeting_as_academic: Meeting[];
}

export interface Course {
    id: number;
    name: string;
}

export interface Enrollment {
    id: number;
    student_id: number;
    subject_id: number;
    status: EnrollmentStatus;
    situation: EnrollmentSituation;
    date_enrollment: string;
    date_updated_enrollment: string;
}

export interface Subject {
    id: number;
    name: string;
    code: string;
}
  
export interface Ticket {
    id: number;
    created_at: string;
    status: TicketStatus;
    type: string;
    description: string;
    meeting: Meeting[];
    ticket_comments: TicketComment[];
    ticket_messages: TicketMessages[];
    student_id: number;
}

export interface Meeting {
    id: number;
    created_at: string;
    validated: boolean;
    academic_id: number;
    student_id: number;
    ticket_id: number;
}

export interface ChatLogs {
    id: number;
    log: number[];
    meeting: boolean;
    ticket: boolean;
}
  
export interface TicketMessages {
    id: number;
    message: string;
    sent_at: string;
    sender_id: number;
    receiver_id: number;
    ticket_id: number;
}
 
export interface TicketComment {
    id: number;
    private: boolean;
    visualization: TicketVisualization;
    comment: string;
    created_at: string;
    ticket_id: number;
    academic_id: number;
}

export interface ChatbotQuestion {
    id: number;
    question: string;
    parent_id?: number;
    children: ChatbotQuestion[];
    type: MessageType;
    level: number;
    index?: number;
    sessions: Session[];
}

export interface Session {
    id: number;
    user_id?: number;
    phone_number?: string;
    question_id?: number;
    started_at: string;
    last_activity_at: string;
    expired: boolean;
  
    req_count: number;
    req_reset?: string;
  
    error_streak: number;
    warn_count: number;
    last_warn_at?: string;
    blacklist_until?: string;
}

export type Situation = 'ACTIVE' | 'INACTIVE' | 'DELETED';
export type Role = 'ADMIN' | 'SUPERVISOR' | 'COORDINATOR' | 'STUDENT' | 'USER';
export type TicketStatus = 'FINISHED' | 'PENDING' | 'ONGOING';
export type EnrollmentStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING';
export type EnrollmentSituation = 'PLENO' | 'CURRICULAR' | 'EXTRA';
export type TicketVisualization = 'ADMINS' | 'SUPERVISORS' | 'COORDINATORS';
export type MessageType = 'TITLE' | 'QUESTION' | 'FINAL' | 'FILE';  