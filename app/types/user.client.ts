export interface RegisterCredentials {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone?: string;
  branchCode: string;
  subBranchCode?: string;
  department?: string;
  position?: string;
  password: string;
  status?: string | "P" | "A" | "R";
  acceptTerms?: boolean;
}

export interface GetUsers {
  page: number;
  size: number;
}

export interface UserData {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  department: string;
  branchCode: string;
  subBranchCode: string;
  position: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface UsersReponse {
  statusType: string;
  status?: string;
  message?: string;
  data: {
    totalItems: number;
    data: UserData[];
    totalPages: number;
    currentPage: number;
  };
  timestamp?: string;
}

export interface  UserResponse {
  statusType: string;
  status?: string;
  message?: string;
  data: UserData;
  timestamp?: string;

}
