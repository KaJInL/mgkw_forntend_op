import type {App} from "vue";

import {setup as tailwindcss} from "./tailwindcss"
import {setup as router} from "./router"
import {setup as pinia} from "./pinia"
import {setup as i18n} from "./i18n"

const modules = [tailwindcss, router, pinia,i18n]

export default function (app: App) {
    modules.map((setup) => setup(app))

}