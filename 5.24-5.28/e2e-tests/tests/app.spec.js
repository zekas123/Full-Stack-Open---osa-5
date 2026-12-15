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
  await page.getByRole('button', { name: 'create new blog' }).click()

  await page.getByPlaceholder('write title here').fill(title)
  await page.getByPlaceholder('write author here').fill(author)
  await page.getByPlaceholder('write url here').fill(url)

  await page.getByRole('button', { name: 'create' }).click()
}

const blogByTitle = (page, title) =>
  page.locator('.blog').filter({ hasText: title })

const openBlog = async (page, title) => {
  await blogByTitle(page, title).getByRole('link').click()
  await expect(page.getByRole('heading', { name: new RegExp(title) })).toBeVisible()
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

  test('navigation links change the view', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()
    await expect(page.getByText('log in to application')).toBeVisible()

    await page.getByRole('link', { name: 'blogs' }).click()
    await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await login(page, mainUser.username, mainUser.password)

      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await login(page, mainUser.username, 'wrongpassword')

      await expect(page.getByText('Wrong username or password')).toBeVisible()
      await expect(page.getByText('log in to application')).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toHaveCount(0)
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await login(page, mainUser.username, mainUser.password)
    })

    test('logging out returns to the blog list', async ({ page }) => {
      await logout(page)

      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'logout' })).toHaveCount(0)
    })

    test('a new blog can be created', async ({ page }) => {
      const blog = { title: 'Testiblogi', author: 'Testaaja', url: 'http://testi.fi' }

      await createBlog(page, blog)

      await expect(blogByTitle(page, blog.title)).toBeVisible()
      await expect(blogByTitle(page, blog.title)).toContainText(blog.author)
      await expect(
        page.getByText(`a new blog '${blog.title}' by ${blog.author} added`)
      ).toBeVisible()
    })

    test('a single blog can be opened from the list', async ({ page }) => {
      const blog = { title: 'Yksittäinen blogi', author: 'Testaaja', url: 'http://yksi.fi' }

      await createBlog(page, blog)
      await openBlog(page, blog.title)

      const view = page.locator('.blogView')
      await expect(view).toContainText(blog.url)
      await expect(view).toContainText('likes 0')
      await expect(view).toContainText(`added by ${mainUser.name}`)
    })

    test('a blog can be liked', async ({ page }) => {
      const blog = { title: 'Tykkäysblogi', author: 'Testaaja', url: 'http://tykkays.fi' }

      await createBlog(page, blog)
      await openBlog(page, blog.title)

      const view = page.locator('.blogView')
      await expect(view).toContainText('likes 0')

      await view.getByRole('button', { name: 'like' }).click()
      await expect(view).toContainText('likes 1')

      await view.getByRole('button', { name: 'like' }).click()
      await expect(view).toContainText('likes 2')
    })

    test('only logged in users can like a blog', async ({ page }) => {
      const blog = { title: 'Anonyymi blogi', author: 'Testaaja', url: 'http://anonyymi.fi' }

      await createBlog(page, blog)
      await logout(page)

      await openBlog(page, blog.title)

      await expect(page.locator('.blogView')).toContainText('likes 0')
      await expect(page.getByRole('button', { name: 'like' })).toHaveCount(0)
    })

    test('the creator can delete their blog', async ({ page }) => {
      const blog = { title: 'Poistettava blogi', author: 'Testaaja', url: 'http://poisto.fi' }

      await createBlog(page, blog)
      await openBlog(page, blog.title)

      page.on('dialog', async (dialog) => {
        expect(dialog.type()).toBe('confirm')
        await dialog.accept()
      })

      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(blogByTitle(page, blog.title)).toHaveCount(0)
    })

    test('only the creator sees the remove button', async ({ page, request }) => {
      const blog = { title: 'Toisen blogi', author: 'Testaaja', url: 'http://toinen.fi' }

      await createBlog(page, blog)

      // Luonut käyttäjä näkee poistonapin
      await openBlog(page, blog.title)
      await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()

      await logout(page)

      // Toinen käyttäjä ei näe poistonappia
      const createdUser = await request.post(`${BACKEND}/api/users`, { data: otherUser })
      expect(createdUser.ok()).toBeTruthy()

      await login(page, otherUser.username, otherUser.password)

      await openBlog(page, blog.title)
      await expect(page.locator('.blogView')).toContainText(blog.url)
      await expect(page.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })

    test('blogs are sorted by likes, most liked first', async ({ page, request }) => {
      const loginResponse = await request.post(`${BACKEND}/api/login`, {
        data: { username: mainUser.username, password: mainUser.password },
      })
      expect(loginResponse.ok()).toBeTruthy()

      const { token } = await loginResponse.json()
      const headers = { Authorization: `Bearer ${token}` }

      const blogs = [
        { title: 'Vähiten tykkäyksiä', author: 'A', url: 'http://a.fi', likes: 1 },
        { title: 'Eniten tykkäyksiä', author: 'B', url: 'http://b.fi', likes: 7 },
        { title: 'Keskimmäinen', author: 'C', url: 'http://c.fi', likes: 4 },
      ]

      for (const blog of blogs) {
        const response = await request.post(`${BACKEND}/api/blogs`, { headers, data: blog })
        expect(response.ok()).toBeTruthy()
      }

      await page.reload()

      await expect(page.locator('.blog').nth(0)).toContainText('Eniten tykkäyksiä')
      await expect(page.locator('.blog').nth(1)).toContainText('Keskimmäinen')
      await expect(page.locator('.blog').nth(2)).toContainText('Vähiten tykkäyksiä')
    })
  })
})
