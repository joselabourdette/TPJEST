import { Test, TestingModule } from '@nestjs/testing';
import { NotebooksService } from './notebooks.service';
import { Notebook } from './entities/notebook.entity';
import { CreateNotebookDto } from './dto/create-notebook.dto';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

describe('NotebooksService', () => {
  let service: NotebooksService;
  let repo: jest.Mocked<Repository<Notebook>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotebooksService,
        {
          provide: getRepositoryToken(Notebook),
          useValue: {
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<NotebooksService>(NotebooksService);
    repo = module.get(getRepositoryToken(Notebook));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Testeando findAll', () => {
    it('Debería devolver un arreglo de notebooks', async () => {
      let mockNotebooks: Notebook[] = [
        { id: 1, title: 'HP', content: 'Formatear disco' } as Notebook,
      ];
      repo.find.mockResolvedValue(mockNotebooks);
      let result = await service.findAll();
      expect(result).toEqual(mockNotebooks);
    });

    it('Debería devolver un arreglo vacío si no hay notebooks', async () => {
      repo.find.mockResolvedValue([]);
      let result = await service.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('Testeando create', () => {
    it('Debería crear y guardar una notebook', async () => {
      let dto: CreateNotebookDto = {
        title: 'Lenovo',
        content: 'Cambiar pantalla',
      };
      let mockNotebook: Notebook = { id: 1, ...dto } as Notebook;
      repo.create.mockReturnValue(mockNotebook);
      repo.save.mockResolvedValue(mockNotebook);
      let result = await service.create(dto);
      expect(result).toEqual(mockNotebook);
    });

    it('Debería dar error si SAVE falla', async () => {
      let dto: CreateNotebookDto = {
        title: 'Dell',
        content: 'Falla en disco',
      };
      let mockNotebook: Notebook = { id: 2, ...dto } as Notebook;
      repo.create.mockReturnValue(mockNotebook);
      repo.save.mockRejectedValue(new Error('DB save error'));
      await expect(service.create(dto)).rejects.toThrow('DB save error');
    });
  });
});
