import vine from '@vinejs/vine'

export const createTransactionValidator = vine.compile(
  vine.object({
    clientId: vine.number().positive(),
    products: vine.array(
      vine.object({
        id: vine.number().positive(),
        quantity: vine.number().positive(),
      })
    ).minLength(1),
    card: vine.object({
      number: vine.string().minLength(13).maxLength(19),
      cvv: vine.string().minLength(3).maxLength(4),
    }),
  })
)
