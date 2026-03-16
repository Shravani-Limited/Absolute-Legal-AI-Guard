import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { LoadingOverlay } from "./LoadingOverlay"

describe("LoadingOverlay", () => {
  it("should not render when visible is false", () => {
    const { container } = render(<LoadingOverlay visible={false} />)
    expect(container.firstChild).toBeNull()
  })

  it("should render when visible is true", () => {
    render(<LoadingOverlay visible={true} />)
    expect(screen.getByRole("status")).toBeInTheDocument()
  })

  it("should display spinner when visible", () => {
    render(<LoadingOverlay visible={true} />)
    const spinner = screen.getByRole("status").querySelector("svg")
    expect(spinner).toBeInTheDocument()
    expect(spinner).toHaveClass("animate-spin")
  })

  it("should display optional message when provided", () => {
    const message = "Loading your data..."
    render(<LoadingOverlay visible={true} message={message} />)
    expect(screen.getByText(message)).toBeInTheDocument()
  })

  it("should not display message when not provided", () => {
    render(<LoadingOverlay visible={true} />)
    // Only the screen reader text should be present
    expect(screen.getByText("Loading, please wait...")).toBeInTheDocument()
    // But no visible message paragraph
    const paragraphs = screen.queryByText(/Loading, please wait.../)
    expect(paragraphs?.tagName).not.toBe("P")
  })

  it("should have glassmorphism styling", () => {
    render(<LoadingOverlay visible={true} />)
    const overlay = screen.getByRole("status")
    expect(overlay).toHaveClass("backdrop-blur-md")
    expect(overlay).toHaveClass("bg-black/60")
  })

  it("should have fade-in animation", () => {
    render(<LoadingOverlay visible={true} />)
    const overlay = screen.getByRole("status")
    expect(overlay).toHaveClass("animate-fade-in")
  })

  it("should have proper ARIA attributes", () => {
    render(<LoadingOverlay visible={true} message="Processing..." />)
    const overlay = screen.getByRole("status")
    expect(overlay).toHaveAttribute("aria-live", "polite")
    expect(overlay).toHaveAttribute("aria-busy", "true")
  })

  it("should provide screen reader text", () => {
    render(<LoadingOverlay visible={true} />)
    expect(screen.getByText("Loading, please wait...")).toHaveClass("sr-only")
  })

  it("should use custom message for screen reader when provided", () => {
    const message = "Uploading files..."
    render(<LoadingOverlay visible={true} message={message} />)
    const srText = screen.getAllByText(message)
    expect(srText.some(el => el.classList.contains("sr-only"))).toBe(true)
  })

  it("should apply custom className", () => {
    render(<LoadingOverlay visible={true} className="custom-class" />)
    const overlay = screen.getByRole("status")
    expect(overlay).toHaveClass("custom-class")
  })

  it("should be positioned as full-screen overlay", () => {
    render(<LoadingOverlay visible={true} />)
    const overlay = screen.getByRole("status")
    expect(overlay).toHaveClass("fixed")
    expect(overlay).toHaveClass("inset-0")
    expect(overlay).toHaveClass("z-50")
  })

  it("should center content", () => {
    render(<LoadingOverlay visible={true} />)
    const overlay = screen.getByRole("status")
    expect(overlay).toHaveClass("flex")
    expect(overlay).toHaveClass("items-center")
    expect(overlay).toHaveClass("justify-center")
  })
})
