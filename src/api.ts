const handleResponse = async (res: Response) => {
  if (res.status === 401) {
    window.location.reload();
    throw new Error('Sessão expirada');
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
};

export const api = {
  list:     (filter: string = '') => fetch(`/api/transactions${filter}`).then(handleResponse),
  create:   (tx: any) => fetch('/api/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tx) }).then(handleResponse),
  update:   (id: number, tx: any) => fetch(`/api/transactions/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tx) }).then(handleResponse),
  setPaid:  (id: number, paid: boolean) => fetch(`/api/transactions/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paid }) }).then(handleResponse),
  payPartial: (id: number, pay: number) => fetch(`/api/transactions/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pay }) }).then(handleResponse),
  setPaidBulk: (ids: number[], paid: boolean) => fetch('/api/transactions', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, paid }) }).then(handleResponse),
  removeBulk: (ids: number[]) => fetch('/api/transactions', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) }).then(handleResponse),
  remove:   (id: number) => fetch(`/api/transactions/${id}`, { method: 'DELETE' }).then(handleResponse),
  dashboard:(filter: string = '') => fetch(`/api/dashboard${filter}`).then(handleResponse),
  categories:() => fetch('/api/categories').then(handleResponse),
  accounts: () => fetch('/api/accounts').then(handleResponse),
  setBudget:(data: any) => fetch('/api/budgets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handleResponse),
  importCSV:(csvData: string, account_id: number) => fetch('/api/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ csvData, account_id }) }).then(handleResponse),
};