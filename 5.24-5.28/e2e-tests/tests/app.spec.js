const { test, expect } = require('@playwright/test')

const BACKEND = 'http://localhost:3003'
const FRONTEND = 'http://localhost:5173'

const mainUser = {
  name: 'Matti Luukkainen',
  username: 'mluukkai',
  password: 'salainen',
}

const otherUser = {
  name: 'Toinen Käyttäjä',
  username: 'toinen',
  password: 'salasana',
}

const login = async (page, username, password) => {
  await page.goto(`${FRONTEND}/login`)

  await page.locator('input[type="text"]').fill(username)
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const logout = async (page) => {
  await page.getByRole('button', { name: 'logout' }).click()
}

const createBlog = async (page, { title, author, url }) => {
  await page.getByRole('link', { name: 'create new' }).click()

  await page.getByPlaceholder('write title here').fill(title)
  await page.getByPlaceholder('write author here').fill(author)
  await page.getByPlaceholder('write url here').fill(url)

  await page.getByRole('button', { name: 'create' }).click()
}

const blogByTitle = (page, title) =>
  page.locator('.blog').filter({ hasText: title })

const apiLogin = async (request, { username, password }) => {
  const response = await request.post(`${BACKEND}/api/login`, {
    data: { username, password },
  })
  expect(response.ok()).toBeTruthy()

  const { token } = await response.json()
  return token
}

const createBlogWithApi = async (request, token, blog) => {
  const response = await request.post(`${BACKEND}/api/blogs`, {
    headers: { Authorization: `Bearer ${token}` },
    data: blog,
  })
  expect(response.ok()).toBeTruthy()
}

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    const reset = await request.post(`${BACKEND}/api/testing/reset`)
    expect(reset.ok()).toBeTruthy()

    const createdUser = await request.post(`${BACKEND}/api/users`, { data: mainUser })
    expect(createdUser.ok()).toBeTruthy()

    await page.goto(FRONTEND)
  })

  test('blog list is shown on the front page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
    await expect(page.getByText('log in to application')).toHaveCount(0)
  })

  test('login page can be opened from the navigation bar', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()

    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await login(page, mainUser.username, mainUser.password)

      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
      await expect(page.getByRole('link', { name: 'create new' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await login(page, mainUser.username, 'wrongpassword')

      await expect(page.getByText('Wrong username or password')).toBeVisible()
      await expect(page.getByText('log in to application')).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toHaveCount(0)
    })

    test('logging out returns to the blog list', async ({ page }) => {
      await login(page, mainUser.username, mainUser.password)
      await logout(page)

      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toHaveCount(0)
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await login(page, mainUser.username, mainUser.password)
    })

    test('a blog can be created', async ({ page }) => {
      const blog = { title: 'Testiblogi', author: 'Testaaja', url: 'http://testi.fi' }

      await createBlog(page, blog)

      // luonnin jälkeen palataan kaikkien blogien näkymään
      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(blogByTitle(page, blog.title)).toBeVisible()
      await expect(blogByTitle(page, blog.title)).toContainText(blog.author)
    })

    test('a blog can be liked', async ({ page, request }) => {
      // blogi luodaan toisen käyttäjän toimesta, koska tekijä ei voi tykätä omasta blogistaan
      const createdUser = await request.post(`${BACKEND}/api/users`, { data: otherUser })
      expect(createdUser.ok()).toBeTruthy()

      const token = await apiLogin(request, otherUser)
      const blog = { title: 'Toisen blogi', author: 'Toinen', url: 'http://toinen.fi' }
      await createBlogWithApi(request, token, blog)
      await page.reload()

      await page.getByRole('link', { name: `${blog.title} ${blog.author}` }).click()

      const view = page.locator('.blogView')
      await expect(view).toContainText('likes 0')

      await view.getByRole('button', { name: 'like' }).click()
      await expect(view).toContainText('likes 1')
    })

    test('a blog can be deleted', async ({ page }) => {
      const blog = { title: 'Poistettava blogi', author: 'Testaaja', url: 'http://poisto.fi' }

      await createBlog(page, blog)
      await blogByTitle(page, blog.title).getByRole('link').click()

      page.on('dialog', async (dialog) => {
        expect(dialog.type()).toBe('confirm')
        await dialog.accept()
      })

      await page.getByRole('button', { name: 'remove' }).click()

      // poiston jälkeen palataan kaikkien blogien näkymään
      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(blogByTitle(page, blog.title)).toHaveCount(0)
    })
  })
})
