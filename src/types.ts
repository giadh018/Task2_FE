export interface Customer {
  firstname: string;
  lastname: string;
  streetaddress: string;
  postcode: string;
  city: string;
  email: string;
  phone: string;
  _links: { self: { href: string } };
}

export interface Training {
  id: number;
  date: string;
  duration: number;
  activity: string;
  customer: { firstname: string; lastname: string } | null;
}
