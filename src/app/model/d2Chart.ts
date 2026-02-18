export interface TreeResponse {
  nodes: node[];
}
export interface node {
  id: string;
  label: string | any;
  childrens: node[];
}

