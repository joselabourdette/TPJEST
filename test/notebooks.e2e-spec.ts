import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { Notebook } from '../src/notebooks/entities/notebook.entity';
import { NotebooksModule } from '../src/notebooks/notebooks.module';
import { DataSource } from 'typeorm';

let dataSource: DataSource; // Variable para manejar la conexión a la base de datos (por el error de la terminal)

describe('NotebooksController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // Importo esto por el error de la terminal que les pase a Mauricio y Leandro
        TypeOrmModule.forRoot({
          type: 'mysql',
          host: 'localhost',
          port: 3306,
          username: 'root',
          password: 'Admin',
          database: 'notebooks',
          entities: [Notebook],
          synchronize: true,
        }),
        NotebooksModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init(); // inicio la app
    dataSource = moduleFixture.get<DataSource>(DataSource); // inicio la variable de la conexión a la base de datos
  });

  afterAll(async () => {
    await dataSource.destroy(); // cierra la conexión a la base de datos
    await app.close(); // cierra la app al terminar
    // Ambos los uso para evitar un error de la terminal de que queda abiera la concexión con la Base de Datos
  });

  it('Usando POST debería crear una notebook', async () => {
    let dto = { title: 'commodore 64', content: 'Limpiar teclado' };

    let respuesta = await request(app.getHttpServer())
      .post('/notebooks')
      .send(dto)
      .expect(HttpStatus.CREATED);

    expect(respuesta.body).toHaveProperty('id');
    expect(respuesta.body.title).toBe(dto.title);
    expect(respuesta.body.content).toBe(dto.content);
  });

  it('Usando GET debería devolver un array de notebooks', async () => {
    let respuesta2 = await request(app.getHttpServer())
      .get('/notebooks')
      .expect(HttpStatus.OK);

    expect(respuesta2.body).toBeInstanceOf(Array);
    respuesta2.body.forEach((item: Notebook) => {
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('title');
      expect(item).toHaveProperty('content');
    });
  });

  it('Usando POST debería lanzar error si el DTO es inválido', async () => {
    let dto = { title: null, content: 'Error forzado' };

    let respuesta3 = await request(app.getHttpServer())
      .post('/notebooks')
      .send(dto)
      .expect(HttpStatus.BAD_REQUEST);

    expect(respuesta3.body.message).toBe('Error creating notebook');
  });

  it('Usando GET debería devolver 500 si hay error de base de datos', async () => {
    // Cierro la conexión a la base de datos
    await dataSource.destroy();

    let respuesta = await request(app.getHttpServer())
      .get('/notebooks')
      .expect(HttpStatus.INTERNAL_SERVER_ERROR);

    expect(respuesta.body).toHaveProperty('statusCode', 500);
    expect(respuesta.body).toHaveProperty(
      'message',
      'Error retrieving notebooks',
    );

    // Abro la conexión nuevamente
    dataSource = await app.get(DataSource).initialize();
  });
});
