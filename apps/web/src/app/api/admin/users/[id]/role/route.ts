import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongo";
import { isUserRole } from "@/lib/roles";
import { getServerSession } from "@/lib/session";

type AdminRoleUpdateBody = {
  role?: unknown;
};

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid user id." }, { status: 400 });
    }

    const body = (await request.json()) as AdminRoleUpdateBody;
    if (!isUserRole(body.role)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    const db = await getDb();
    const users = db.collection("user");
    const targetId = new ObjectId(id);
    const target = await users.findOne({ _id: targetId });

    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (target._id.toString() === session.user.id && body.role !== "ADMIN") {
      return NextResponse.json(
        { error: "You cannot remove your own admin role." },
        { status: 400 },
      );
    }

    if (target.role === "ADMIN" && body.role !== "ADMIN") {
      const adminCount = await users.countDocuments({ role: "ADMIN" });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "At least one admin must remain." },
          { status: 409 },
        );
      }
    }

    await users.updateOne(
      { _id: targetId },
      {
        $set: {
          role: body.role,
          roleUpdatedAt: new Date(),
          roleUpdatedBy: session.user.id,
        },
      },
    );

    return NextResponse.json({
      user: {
        id: target._id.toString(),
        role: body.role,
      },
    });
  } catch (error) {
    console.error("Failed to update user role", error);
    return NextResponse.json(
      { error: "Unable to update role right now." },
      { status: 500 },
    );
  }
}
