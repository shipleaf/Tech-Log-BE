/**
 * 커서 페이지네이션 결과.
 *
 * 서비스가 목록을 이 타입으로 반환하면 `ResponseInterceptor`가
 * `{ data, meta: { nextCursor, hasNext } }` envelope로 변환한다 — api.md 참고.
 */
export class Paginated<T> {
  constructor(
    public readonly items: T[],
    /** 다음 페이지 커서. 마지막 페이지면 null. */
    public readonly nextCursor: string | null,
  ) {}
}
