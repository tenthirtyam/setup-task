/**
 * @license
 * SPDX-License-Identifier: MIT
 *
 * SPDX-FileCopyrightText: 2025-2026 Ryan Johnson
 *
 * Mock for @actions/core
 */

export const getInput = jest.fn();
export const setOutput = jest.fn();
export const setFailed = jest.fn();
export const info = jest.fn();
export const debug = jest.fn();
export const warning = jest.fn();
export const error = jest.fn();
export const exportVariable = jest.fn();
export const addPath = jest.fn();
