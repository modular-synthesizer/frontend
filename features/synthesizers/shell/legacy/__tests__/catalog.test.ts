import { describe, expect, it } from "vitest"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import type { HttpError } from "../../../../shared/http/http"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { CatalogEntry, CatalogStatus } from "../../../core/data/Catalog.type"
import type { ListCatalogFct } from "../../api/listCatalog.http"
import { makeLoadCatalog, type CatalogTarget } from "../catalog.adapter"

type CatalogResponse = Result<CatalogEntry[], HttpError>

const vco: CatalogEntry = { id: toObjectId("id.vco"), name: "VCO", category: "sources" }
const vcf: CatalogEntry = { id: toObjectId("id.vcf"), name: "VCF", category: "filters" }
const error: HttpError = { status: 500, key: "unknown", message: "unknown" }

function setup(status: CatalogStatus, entries: CatalogEntry[] = []) {
  const pending: ((response: CatalogResponse) => void)[] = []
  const list: ListCatalogFct = () => new Promise(resolve => { pending.push(resolve) })
  const target: CatalogTarget = { entries: { value: entries }, status: { value: status } }
  const loadCatalog = makeLoadCatalog(list)
  return {
    target,
    open: () => loadCatalog(target),
    respond: (response: CatalogResponse) => pending.at(-1)?.(response),
    calls: () => pending.length,
  }
}

describe("loadCatalog", () => {
  it("is loading during the request, then loaded with the entries of the catalog", async () => {
    const { target, open, respond, calls } = setup("idle")
    const opening = open()
    expect(target).toEqual({ entries: { value: [] }, status: { value: "loading" } })
    respond(ok([ vco, vcf ]))
    await opening
    expect(target).toEqual({ entries: { value: [ vco, vcf ] }, status: { value: "loaded" } })
    expect(calls()).toBe(1)
  })

  it("does not request a catalog that is already loaded", async () => {
    const { target, open, calls } = setup("loaded", [ vco ])
    await open()
    expect(calls()).toBe(0)
    expect(target).toEqual({ entries: { value: [ vco ] }, status: { value: "loaded" } })
  })

  it("sends a single request when opened twice during the loading", async () => {
    const { target, open, respond, calls } = setup("idle")
    const first = open()
    const second = open()
    expect(calls()).toBe(1)
    respond(ok([ vco ]))
    await Promise.all([ first, second ])
    expect(target).toEqual({ entries: { value: [ vco ] }, status: { value: "loaded" } })
  })

  it("is failed with an empty catalog on an HTTP error", async () => {
    const { target, open, respond } = setup("idle")
    const opening = open()
    respond(ko(error))
    await opening
    expect(target).toEqual({ entries: { value: [] }, status: { value: "failed" } })
  })

  it("requests the catalog again when reopened after a failure", async () => {
    const { target, open, respond, calls } = setup("idle")
    const failing = open()
    respond(ko(error))
    await failing
    const reopening = open()
    expect(target.status.value).toBe("loading")
    respond(ok([ vco ]))
    await reopening
    expect(calls()).toBe(2)
    expect(target).toEqual({ entries: { value: [ vco ] }, status: { value: "loaded" } })
  })
})