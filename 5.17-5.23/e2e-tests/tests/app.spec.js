const { test, expect } = require('@playwright/test')

const TEST_USER = {
  name: 'Matti Luukkainen',
  username: 'mluukkai',
  password: 'salainen'
}
const TEST_USER2 = {
  name: 'Test User',
  username: 'testuser',
  password: 'testpassword'
}

async function login(page, { username, password }) {
  await page.locator('input[type="text"]').fill(username)
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

async function createBlog(page, { title, author, url }) {
  await page.getByRole('button', { name: 'create new blog' }).click()
  await page.getByPlaceholder('write title here').fill(title)
  await page.getByPlaceholder('write author here').fill(author)
  await page.getByPlaceholder('write url here').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
}

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: TEST_USER
    })
    await page.goto('http://localhost:5173')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  test.describe('login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await login(page, TEST_USER)
      await expect(page.getByText('blogs')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await login(page, { username: TEST_USER.username, password: 'wrongpassword' })
      await expect(page.getByText('Wrong username or password')).toBeVisible()
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await login(page, TEST_USER)
    })

    test('a new blog can be created', async ({ page }) => {
      const title = `Created Blog ${Date.now()}`
      await createBlog(page, {
        title,
        author: 'Test Blog Author',
        url: 'http://testblog.com'
      })

      const blog = page.locator('.blog').filter({ hasText: title })
      await expect(blog).toHaveCount(1)
      await expect(blog).toContainText('Test Blog Author')
      await blog.getByRole('button', { name: 'view' }).click()
      await expect(blog).toContainText('http://testblog.com')
    })

    test('a blog can be liked', async ({ page }) => {
      const title = `Liked Blog ${Date.now()}`
      await createBlog(page, {
        title,
        author: 'Test Blog Author',
        url: 'http://testblog.com'
      })

      const blog = page.locator('.blog').filter({ hasText: title })
      await expect(blog).toHaveCount(1)
      await blog.getByRole('button', { name: 'view' }).click()
      await expect(blog).toContainText('likes 0')

      await blog.getByRole('button', { name: 'like' }).click()
      await expect(blog).toContainText('likes 1')
    })
    test('a blog can be removed', async ({ page }) => {
    const title = `Removed Blog ${Date.now()}`
    await createBlog(page, {
        title,
        author: 'Test Blog Author',
        url: 'http://testblog.com'
    })

    const blog = page.locator('.blog').filter({ hasText: title })
    await expect(blog).toHaveCount(1)
    await blog.getByRole('button', { name: 'view' }).click()

    page.once('dialog', async (dialog) => {
        expect(dialog.type()).toBe('confirm')
        expect(dialog.message()).toContain('Remove blog')
        await dialog.accept()
    })
    await blog.getByRole('button', { name: /remove|delete/i }).click()
    await expect(blog).toHaveCount(0)
    })
    
    test('only creator can see remove button', async ({ page, request }) => {
    const title = `Private Blog ${Date.now()}`

    await request.post('http://localhost:3003/api/users', {
        data: TEST_USER2
    })

    await createBlog(page, {
        title,
        author: 'Matti Luukkainen',
        url: 'http://example.com'
    })

    await page.getByRole('button', { name: 'logout' }).click()
    await login(page, TEST_USER2)

    const blog = page.locator('.blog').filter({ hasText: title })
    await expect(blog).toHaveCount(1)
    await blog.getByRole('button', { name: 'view' }).click()
    await expect(blog.getByRole('button', { name: /remove|delete/i })).toHaveCount(0)
    })
    test('blogs are ordered by likes', async ({ page }) => {
  const runId = Date.now()
  const blogs = [
    { title: `Blog 1 ${runId}`, author: 'Author 1', url: 'http://example.com/1', likes: 1 },
    { title: `Blog 2 ${runId}`, author: 'Author 2', url: 'http://example.com/2', likes: 3 },
    { title: `Blog 3 ${runId}`, author: 'Author 3', url: 'http://example.com/3', likes: 2 }
  ]

  for (const blogData of blogs) {
    await createBlog(page, blogData)

    const blog = page.locator('.blog').filter({ hasText: blogData.title })
    await expect(blog).toHaveCount(1)
    await blog.getByRole('button', { name: 'view' }).click()

    for (let i = 0; i < blogData.likes; i++) {
      await blog.getByRole('button', { name: /like/i }).click()
      await expect(blog).toContainText(`likes ${i + 1}`)
    }
  }

  const allBlogs = page.locator('.blog')
  const count = await allBlogs.count()
  const renderedLikes = []

  for (let i = 0; i < count; i++) {
    const text = await allBlogs.nth(i).innerText()
    const match = text.match(/likes\s+(\d+)/i)
    if (match) {
      renderedLikes.push(Number(match[1]))
    }
  }

  expect(renderedLikes.length).toBeGreaterThanOrEqual(3)

  for (let i = 0; i < renderedLikes.length - 1; i++) {
    expect(renderedLikes[i]).toBeGreaterThanOrEqual(renderedLikes[i + 1])
  }
})

})




})
    
