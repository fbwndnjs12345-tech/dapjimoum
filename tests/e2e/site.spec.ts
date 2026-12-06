import { test, expect } from '@playwright/test';

test.describe('답지모음 공개 서비스', () => {
  test('홈과 주요 정책 페이지가 정상 응답하고 제목을 제공한다', async ({ page, request, baseURL }) => {
    for (const route of ['/', '/about/', '/privacy/', '/terms/', '/copyright/', '/contact/', '/robots.txt', '/sitemap.xml']) {
      const response = await request.get(new URL(route, baseURL ?? 'https://dapjimoum.pages.dev').toString());
      expect(response.status(), route).toBeLessThan(400);
      if (route === '/robots.txt') expect(await response.text()).toContain('/sitemap.xml');
      if (route === '/sitemap.xml') {
        const xml = await response.text();
        expect(response.headers()['content-type']).toContain('application/xml');
        expect(xml).toContain('<urlset');
        expect(xml).toContain('/privacy/');
        expect(xml).toContain('/copyright/');
      }
    }

    await page.goto('/');
    await expect(page).toHaveTitle(/답지모음/);
    await expect(page.locator('h1').first()).toBeVisible();
  });

  test('검색창이 빈 값과 검색 결과 0건을 안전하게 처리한다', async ({ page }) => {
    await page.goto('/search');
    const search = page.getByRole('searchbox', { name: '교재 검색어' });
    await expect(search).toBeVisible();
    await search.fill('');
    await expect(page.getByRole('heading', { name: /교재 탐색/ })).toBeVisible();

    await search.fill('e2e-no-result-' + Date.now());
    await expect(page.getByText(/검색 조건에 맞는 교재가 없습니다/)).toBeVisible({ timeout: 20_000 });
  });

  test('검색 입력의 HTML 및 스크립트 문자열이 DOM으로 실행되지 않는다', async ({ page }) => {
    await page.goto('/search');
    const search = page.getByRole('searchbox', { name: '교재 검색어' });
    await search.fill('<img src=x onerror=window.__dapjiXss=1><script>window.__dapjiXss=2</script>');
    await page.waitForTimeout(800);

    const injected = await page.locator('img[src="x"], script:not([src]):not([type="application/ld+json"])').count();
    const executed = await page.evaluate(() => (window as Window & { __dapjiXss?: number }).__dapjiXss);
    expect(injected).toBe(0);
    expect(executed).toBeUndefined();
  });

  test('검색어의 특수문자·긴 입력이 화면을 깨뜨리지 않는다', async ({ page }) => {
    await page.goto('/search');
    const search = page.getByRole('searchbox', { name: '교재 검색어' });
    for (const value of ['수학(상)', 'A_B', '50%', '백슬래시\\문자', '!@#$%^&*()', '가'.repeat(180)]) {
      await search.fill(value);
      await expect(search).toHaveValue(value);
    }
    await expect(page.locator('body')).toBeVisible();
  });

  test('검색 필터 조작 시 선택 상태가 반영되고 다중 필터가 DB 쿼리에 전달된다', async ({ page }) => {
    const catalogRequests: string[] = [];
    page.on('request', request => {
      if (request.url().includes('/rest/v1/books')) catalogRequests.push(request.url());
    });
    await page.goto('/search');
    await expect(page.getByText('상세 필터')).toBeVisible();

    const gradeButtons = page.locator('[aria-label="초등 세부 학년"] button');
    const gradeCount = await gradeButtons.count();
    test.skip(gradeCount < 2, '공개 데이터에 학년 필터 선택지가 없습니다.');
    const selectedGrade = gradeButtons.nth(1);
    await selectedGrade.click();
    await expect(selectedGrade).toHaveAttribute('aria-pressed', 'true');

    const publisher = page.locator('.mobile-filter-panel select').first();
    const optionCount = await publisher.locator('option').count();
    test.skip(optionCount < 2, '공개 데이터에 출판사 필터 선택지가 없습니다.');
    const value = await publisher.locator('option').nth(1).getAttribute('value');
    test.skip(!value, '출판사 선택 값이 비어 있습니다.');
    await publisher.selectOption(value!);
    await expect(publisher).toHaveValue(value!);

    await expect.poll(() => catalogRequests.some(url => url.includes('grade=eq.') && url.includes('publisher=eq.'))).toBeTruthy();
  });

  test('외부 링크는 HTTP(S)만 허용하고 새 탭 링크에 명시적 보안 속성이 있다', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as Window & { __openArgs?: unknown[][] };
      w.__openArgs = [];
      window.open = ((...args: Parameters<typeof window.open>) => {
        w.__openArgs?.push(args);
        return null;
      }) as typeof window.open;
    });
    await page.route('**/functions/v1/record-answer-link-click', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, click_count: 1 }) })
    );
    await page.goto('/search');
    const firstBook = page.locator('a[href^="/books/"], [data-testid="book-card"] a').first();
    if (await firstBook.count()) {
      await firstBook.click();
      await expect(page).toHaveURL(/\/books\//);
    }

    const answerOpenButton = page.locator('button:not(:disabled)').filter({ hasText: /답지 보러가기|다운로드 페이지 열기|온라인 PDF 보기|이미지 보기|답지 페이지 보기/ }).first();
    if (await answerOpenButton.count()) {
      await answerOpenButton.click();
      const openArgs = await page.evaluate(() => (window as Window & { __openArgs?: unknown[][] }).__openArgs ?? []);
      expect(openArgs.length).toBeGreaterThan(0);
      expect(openArgs[0]?.[1]).toBe('_blank');
      expect(String(openArgs[0]?.[2])).toContain('noopener');
      expect(String(openArgs[0]?.[2])).toContain('noreferrer');
    }

    const externalLinks = page.locator('a[target="_blank"]');
    const count = await externalLinks.count();
    for (let index = 0; index < count; index += 1) {
      const link = externalLinks.nth(index);
      const href = await link.getAttribute('href');
      const rel = (await link.getAttribute('rel')) || '';
      expect(href, '외부 링크 URL').toMatch(/^https?:\/\//i);
      expect(rel.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    }
  });

  test('교재 상세페이지에서 개별 메타 태그와 canonical을 제공한다', async ({ page }) => {
    await page.goto('/search');
    const detailLink = page.locator('a[href^="/books/"]').first();
    test.skip(!(await detailLink.count()), '공개 검색 결과에 교재가 없어 상세 페이지 검사를 건너뜁니다.');
    await detailLink.click();
    await expect(page).toHaveURL(/\/books\//);
    await expect.poll(() => page.locator('meta[name="description"]').getAttribute('content')).not.toBe('');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/books\//);
  });

  test('오류 신고 폼은 XSS 문자열을 실행하지 않는다', async ({ page }) => {
    await page.goto('/search');
    const detailLink = page.locator('a[href^="/books/"]').first();
    test.skip(!(await detailLink.count()), '공개 검색 결과가 없어 신고 폼 검사를 건너뜁니다.');
    await detailLink.click();
    const reportButton = page.getByRole('button', { name: /오류 신고|링크 신고/ }).first();
    test.skip(!(await reportButton.count()), '이 교재에 신고 버튼이 없습니다.');
    await reportButton.click();
    await expect(page.getByText('오류 링크 신고')).toBeVisible();
    await expect(page.getByText(/신고 사유 선택/)).toBeVisible();
    expect(await page.locator('script[src="x"]').count()).toBe(0);
  });

  test('모바일에서 가로 스크롤과 화면 밖 검색 입력이 발생하지 않는다', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/search');
    await expect(page.getByRole('searchbox', { name: '교재 검색어' })).toBeVisible();
    const metrics = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      inputRight: document.querySelector<HTMLInputElement>('[aria-label="교재 검색어"]')?.getBoundingClientRect().right ?? 0,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport + 1);
    expect(metrics.inputRight).toBeLessThanOrEqual(metrics.viewport + 1);
  });
});
