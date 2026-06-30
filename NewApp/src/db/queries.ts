// queries.ts
export const INSERT_TICKET_COST = `
  INSERT INTO ticket_costs (ticket_id, amount)
  VALUES (?, ?)
`

export const SELECT_COSTS_BY_TICKET = `
  SELECT *
  FROM ticket_costs
  WHERE ticket_id = ?
`
