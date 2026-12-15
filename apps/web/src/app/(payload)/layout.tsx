/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
import config from '@payload-config'
import '@payloadcms/next/css'
import type { ServerFunctionClient } from 'payload'
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'
import React from 'react'

import { GeistMono, GeistSans, NewsreaderItalic } from '../(frontend)/fonts'
import '@/styles/tokens.css'
import { importMap } from './admin/importMap.js'
import './custom.scss'

// P2-03 section 1.1: the public site's self-hosted fonts and Strata tokens,
// then the Control Room's overrides of Payload's CSS variables.
const fontClasses = `${GeistSans.variable} ${GeistMono.variable} ${NewsreaderItalic.variable}`

type Args = {
  children: React.ReactNode
}

const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({
    ...args,
    config,
    importMap,
  })
}

const Layout = ({ children }: Args) => (
  <RootLayout config={config} htmlProps={{ className: fontClasses }} importMap={importMap} serverFunction={serverFunction}>
    {children}
  </RootLayout>
)

export default Layout
