export interface CustomData {
  id?: string;
  name: string;
  data: string;
}

export interface DataFillerSettings {
  customDataList: CustomData[];
  isAutoCopy: boolean;
}
