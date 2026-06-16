import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import { extname, join } from 'path'
import { randomBytes } from 'crypto'
import * as fs from 'fs'
import { TreatmentsService } from './treatments.service'
import { CreateTreatmentRecordDto } from './dto/create-treatment-record.dto'

const UPLOAD_DIR = join(process.cwd(), 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

@Controller('treatment-records')
export class TreatmentsController {
  constructor(private readonly svc: TreatmentsService) {}

  @Get('procedures')
  listProcedures() {
    return this.svc.listProcedures()
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateTreatmentRecordDto) {
    return this.svc.createTreatmentRecord(dto)
  }

  @Post('uploads')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req: unknown, file: { originalname: string }, cb: (error: Error | null, filename: string) => void) => {
          const unique = randomBytes(6).toString('hex')
          cb(null, `${Date.now()}-${unique}${extname(file.originalname)}`)
        },
      }),
    }),
  )
  upload(@UploadedFile() file: { filename: string; size: number; mimetype: string }) {
    return {
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      size: file.size,
      mimeType: file.mimetype,
    }
  }
}
