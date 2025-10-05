import { auth } from '@clerk/nextjs/server';
import { v2 as cloudinary } from 'cloudinary'
import { NextRequest, NextResponse } from 'next/server'

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
})

interface cloudinaryUploadResult {
    public_id: String,
    [key: string]: any
}

export async function POST(request: NextRequest) {
    const { userId } = await auth();
    if (!userId) {
        return new Response("Unauthorized", { status: 401 })
    }
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const result = await new Promise<cloudinaryUploadResult>((reolve, reject) => {
            const bufferStream = cloudinary.uploader.upload_stream(
                {
                    folder: "next-cloudinary-upload"
                }
                , (error, result) => {
                    if (error) return reject(error);
                    reolve(result as cloudinaryUploadResult);
                }


            )
            bufferStream.end(buffer);
        }
    )
    return NextResponse.json({
        publicId: result.public_id,
    }, { status: 200 })
} catch (error: any) {
    console.log("Upload image faied", error);
    return NextResponse.json({ error: "Upload image failed" }, { status: 500 })
    }
}