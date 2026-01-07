import { Hono } from "hono";
import { prisma } from "../utils/prisma.js";
import { zValidator } from "@hono/zod-validator";
import { createParticipantsValidation, updateParticipantsValidation } from "../validation/participant-validation.js";

export const participantsRoute = new Hono()
  .get("/", async (c) => {
    const data = await prisma.participant.findMany({
      include: { event: true }
    });
    return c.json({ data });
  })

  .get("/:id", async (c) => {
    const id = c.req.param("id");
    const orang = await prisma.participant.findUnique({
      where: { id: id }, 
      include: { event: true }
    });

    if (!orang) {
      return c.json({ pesan: "peserta tidak ada" }, 404);
    }
    return c.json(orang);
  })

  .post("/", zValidator("json", createParticipantsValidation), async (c) => {
    const input = c.req.valid("json");

    
    const cekEvent = await prisma.event.findUnique({
      where: { id: input.eventId }
    });

    if (!cekEvent) {
      return c.json({ pesan: "Event ID salah, data tidak ada" }, 404);
    }

    const baru = await prisma.participant.create({
      data: input,
      include: { event: true }
    });

    return c.json({ data: baru }, 201);
  })

  .patch("/:id", zValidator("json", updateParticipantsValidation), async (c) => {
    const id = c.req.param("id");
    const input = c.req.valid("json");

    const ada = await prisma.participant.findUnique({ where: { id } });
    if (!ada) return c.json({ pesan: "Peserta tidak ditemukan" }, 404);

    const updateData = await prisma.participant.update({
      where: { id },
      data: input,
      include: { event: true }
    });

    return c.json({ data: updateData });
  })

  .delete("/:id", async (c) => {
    const id = c.req.param("id");
    try {
      await prisma.participant.delete({ where: { id } });
      return c.json({ pesan: "Udah kehapus" });
    } catch (e) {
      return c.json({ pesan: "Gagal hapus" }, 400);
    }
  });