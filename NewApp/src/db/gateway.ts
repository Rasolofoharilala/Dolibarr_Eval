// gateway.ts
import { db } from './connection'
import { INSERT_TICKET_COST, SELECT_COSTS_BY_TICKET } from './queries'

export function addTicketCost(ticketId: number, amount: number) {
  return db.prepare(INSERT_TICKET_COST).run(ticketId, amount)
}

export function getCostsByTicket(ticketId: number) {
  return db.prepare(SELECT_COSTS_BY_TICKET).all(ticketId)
}
