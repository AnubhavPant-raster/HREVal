import { Kpi } from "./kpi.model";

export interface Kra {
  kraId: number;
  kraTitle: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
  kpis: Kpi[];
}

