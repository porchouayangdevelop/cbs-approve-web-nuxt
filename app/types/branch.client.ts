export interface BranchCodeItems {
  branchCode: string;
  branchName: string;
}

export interface SubBranchCodeItems {
  branch_code: string;
  sub_branch_code: string;
  branch_name: string;
  branch_local_name: string;
  branch_code_name: string;
}

export interface IResponse {
  message: string;
  status: string;
  error: boolean;
  errorMessage: string;
  data:
  | BranchCodeItems[]
  | BranchCodeItems
  | SubBranchCodeItems[]
  | SubBranchCodeItems;
}
export interface Departments {
  depCode: string;
  depDesc_e: string;
  depDesc_local: string;
}
export interface Positions {
  id?: number;
  eng_position: string;
  local_position: string;
}
