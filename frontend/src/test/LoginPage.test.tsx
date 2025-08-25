/**
 * LoginPage Component Tests
 * These tests verify the basic functionality of the LoginPage component
 */

import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import LoginPage from '../pages/LoginPage'

const theme = createTheme()

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        {component}
      </ThemeProvider>
    </BrowserRouter>
  )
}

describe('LoginPage Component', () => {
  it('should render without crashing', () => {
    renderWithProviders(<LoginPage />)
    // Basic smoke test - if we get here, the component rendered
    expect(document.body).toBeTruthy()
  })

  it('should display the welcome message', () => {
    renderWithProviders(<LoginPage />)
    // Look for welcome text (adjust based on actual LoginPage content)
    const welcomeText = screen.queryByText(/welcome/i) || screen.queryByText(/media-x/i)
    expect(welcomeText).toBeTruthy()
  })
})
