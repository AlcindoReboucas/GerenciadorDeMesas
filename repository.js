export class FoodRepository {
  constructor(database) {
    this.database = database;
  }

  async getFood() { // pega todas as comidas
    try {
      const sql = "select * from comidas";
      const result = await this.database.query(sql);

      return result.rows;
    } catch (erro) {
      return { error: erro.message };
    }
  }

  async getFoodById(id) { //pega pelo id da comida
    try {
      const sql = "select nome, preco from comidas where id = $1";
      const result = await this.database.query(sql, [id]);

      return result.rows;
    } catch (erro) {
      return { error: erro.message };
    }
  }

  async getFillingsById(id) { 
    try {
      const sql = "select nome, preco from filling where id_food = $1";
      const result = await this.database.query(sql, [id]);

      return result.rows;
    } catch (erro) {
      return { error: erro.message };
    }
  }
}
