import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth-interceptor';
import { ClerkService } from './clerk';

const urlApi = `${environment.apiUrl}/produtos`;
const urlExterna = 'https://servico-externo.example.com/recursos';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let clerkService: ClerkService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    clerkService = TestBed.inject(ClerkService);
    vi.spyOn(clerkService, 'getToken').mockResolvedValue('tok');
  });

  afterEach(() => {
    httpMock.verify();
    vi.restoreAllMocks();
  });

  it('adiciona Authorization: Bearer em requisições para a API', async () => {
    http.get(urlApi).subscribe();
    await Promise.resolve();
    await Promise.resolve();

    const req = httpMock.expectOne(urlApi);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok');
    req.flush([]);
    expect(clerkService.getToken).toHaveBeenCalledTimes(1);
  });

  it('não adiciona Authorization em URLs externas', async () => {
    http.get(urlExterna).subscribe();

    const req = httpMock.expectOne(urlExterna);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    expect(clerkService.getToken).not.toHaveBeenCalled();
  });

  it('não adiciona Authorization quando o token é null', async () => {
    vi.spyOn(clerkService, 'getToken').mockResolvedValue(null);
    http.get(urlApi).subscribe();
    await Promise.resolve();
    await Promise.resolve();

    const req = httpMock.expectOne(urlApi);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });
});
