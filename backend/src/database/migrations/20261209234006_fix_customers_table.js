export async function up(knex) {
    // 1. Corrige o nome da tabela (erro de digitação: custumers → customers).
    //    A FK de appointments.customer_id acompanha o rename sozinha.
    await knex.schema.renameTable('custumers', 'customers')

    // 2. RN001: o telefone identifica o cliente e é único DENTRO da barbearia.
    //    Por isso o unique é na combinação (barbershop_id, phone), e não só em phone.
    await knex.schema.alterTable('customers', (table) => {
        table.unique(['barbershop_id', 'phone'])
    })
}

export async function down(knex) {
    // Ordem inversa do up: primeiro remove o unique (a tabela ainda se chama customers)...
    await knex.schema.alterTable('customers', (table) => {
        table.dropUnique(['barbershop_id', 'phone'])
    })

    // ...e só depois volta o nome antigo.
    await knex.schema.renameTable('customers', 'custumers')
}