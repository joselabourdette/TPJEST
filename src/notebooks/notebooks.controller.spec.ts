import { Test, TestingModule } from '@nestjs/testing';
import { NotebooksController } from './notebooks.controller';
import { NotebooksService } from './notebooks.service';
import { CreateNotebookDto } from './dto/create-notebook.dto';
import { Notebook } from './entities/notebook.entity';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('NotebooksController', () => {
  let controller: NotebooksController;
  let service: NotebooksService;

  let mockService = {
    findAll: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotebooksController],
      providers: [
        {
          provide: NotebooksService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<NotebooksController>(NotebooksController);
    service = module.get<NotebooksService>(NotebooksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('Unitarios - findAll', () => {
    it('Debería devolver un arreglo vacío', async () => {
      jest.spyOn(service, 'findAll').mockResolvedValue([]);
      const result = await controller.findAll();
      expect(result).toEqual([]);
    });

    it('Debería devolver un arreglo de notebooks', async () => {
      let mockNotebooks: Notebook[] = [
        { id: 1, title: 'HP', content: 'Formatear disco' } as Notebook,
      ];
      jest.spyOn(service, 'findAll').mockResolvedValue(mockNotebooks);
      let result = await controller.findAll();
      expect(result).toEqual(mockNotebooks);
    });

    it('Debería lanzar la HttpException si findAll falla', async () => {
      jest
        .spyOn(service, 'findAll')
        .mockRejectedValue(new Error('Error retrieving notebooks'));
      await expect(controller.findAll()).rejects.toThrowError(
        new HttpException(
          'Error retrieving notebooks',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('Unitarios - create', () => {
    it('Debería crear y devolver una notebook', async () => {
      let dto: CreateNotebookDto = {
        title: 'Lenovo',
        content: 'Instalar Windows 11',
      };
      let mockNotebook: Notebook = { id: 1, ...dto } as Notebook;
      jest.spyOn(service, 'create').mockResolvedValue(mockNotebook);
      let result = await controller.create(dto);
      expect(result).toEqual(mockNotebook);
    });

    it('Debería lanzar la HttpException si create falla', async () => {
      let dto: CreateNotebookDto = {
        title: 'Lenovo',
        content: 'Instalar Windows 11',
      };
      jest
        .spyOn(service, 'create')
        .mockRejectedValue(new Error('Falla al insertar en la Base de Datos'));
      await expect(controller.create(dto)).rejects.toThrowError(
        new HttpException('Error creating notebook', HttpStatus.BAD_REQUEST),
      );
    });

    it('Debería lanzar la HttpException si create recibe datos incompletos', async () => {
      let invalidDto = { title: '' } as any;
      jest.spyOn(service, 'create').mockImplementation(() => {
        throw new Error('Invalid DTO');
      });
      await expect(controller.create(invalidDto)).rejects.toThrowError(
        HttpException,
      );
    });

    it('Debería devolver notebooks con sus propiedades id, title y content', async () => {
      let mockNotebook = {
        id: 1,
        title: 'Compcact',
        content: 'Revisar salida de audio',
      } as Notebook;
      jest.spyOn(service, 'findAll').mockResolvedValue([mockNotebook]);
      let result = await controller.findAll();
      result.forEach((item) => {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('content');
      });
    });
  });

  describe('Integrando mock service', () => {
    it('Debería crear una notebook y luego devolverla con findAll', async () => {
      let dto: CreateNotebookDto = {
        title: 'Dell',
        content: 'Instalar Office',
      };
      let creada: Notebook = { id: 1, ...dto } as Notebook;

      jest.spyOn(service, 'create').mockResolvedValue(creada);
      jest.spyOn(service, 'findAll').mockResolvedValue([creada]);

      let resultCreate = await controller.create(dto);
      let resultFindAll = await controller.findAll();
      // Valido que la notebook creada y la obtenida con findAll sean iguales
      expect(resultCreate).toEqual(creada);
      expect(resultFindAll).toContainEqual(creada);
      // Valido que se hayan llamado a los métodos del servicio con los parámetros correctos
      expect(service.create).toHaveBeenCalledWith(dto);
      expect(service.findAll).toHaveBeenCalled();
    });
  });
});
