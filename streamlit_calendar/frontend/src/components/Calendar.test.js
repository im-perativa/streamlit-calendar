import React from "react"
import ReactDOM from "react-dom"
import { act } from "react-dom/test-utils"
import { Streamlit } from "streamlit-component-lib"
import Calendar from "./Calendar"

jest.mock("streamlit-component-lib", () => ({
  Streamlit: { setFrameHeight: jest.fn() },
  withStreamlitConnection: (component) => component,
}))

const originalObserver = window.ResizeObserver
const root = document.createElement("div")

afterEach(() => {
  act(() => {
    ReactDOM.unmountComponentAtNode(root)
  })
  window.ResizeObserver = originalObserver
})

function mount() {
  act(() => {
    ReactDOM.render(<Calendar args={{ events: [] }} />, root)
  })
}

test("reports height after tab reveals and resizes without remounting", () => {
  const observer = { observe: jest.fn(), disconnect: jest.fn() }
  window.ResizeObserver = jest.fn(() => observer)
  mount()
  const calendar = root.querySelector(".fc")
  expect(observer.observe).toHaveBeenCalledWith(root.firstChild)
  const notify = window.ResizeObserver.mock.calls[0][0]
  Streamlit.setFrameHeight.mockClear()

  for (const width of [0, 960, 0, 960, 620]) {
    notify([{ contentRect: { width } }])
  }
  expect(Streamlit.setFrameHeight).toHaveBeenCalledTimes(3)
  expect(root.querySelector(".fc")).toBe(calendar)

  act(() => {
    ReactDOM.unmountComponentAtNode(root)
  })
  expect(observer.disconnect).toHaveBeenCalledTimes(1)
})

test("still reports the initial height without ResizeObserver", () => {
  window.ResizeObserver = undefined
  mount()
  expect(Streamlit.setFrameHeight).toHaveBeenCalledTimes(1)
})
