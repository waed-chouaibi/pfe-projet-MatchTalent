import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { UpdateRecommendationDto } from './dto/update-recommendation.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';

@Controller('recommendations')
export class RecommendationsController {
    constructor(private readonly recommendationsService: RecommendationsService) {}

    @UseGuards(AccessTokenGuard)
    @Post()
    create(@Body() createRecommendationDto: CreateRecommendationDto) {
        return this.recommendationsService.create(createRecommendationDto);
    }

    @UseGuards(AccessTokenGuard)
    @Get()
    findAll() {
        return this.recommendationsService.findAll();
    }

    @UseGuards(AccessTokenGuard)
    @Get('candidate/:candidatId')
    async findByCandidate(@Param('candidatId') candidatId: string) {
        const recommendations = await this.recommendationsService.findByCandidat(+candidatId);
        return this.recommendationsService.getRecommendationsWithJobs(+candidatId);
    }

    @UseGuards(AccessTokenGuard)
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.recommendationsService.findOne(+id);
    }

    @UseGuards(AccessTokenGuard)
    @Patch(':id')
    update(@Param('id') id: string, @Body() updateRecommendationDto: UpdateRecommendationDto) {
        return this.recommendationsService.update(+id, updateRecommendationDto);
    }

    @UseGuards(AccessTokenGuard)
    @Patch(':id/view')
    markAsViewed(@Param('id') id: string) {
        return this.recommendationsService.markAsViewed(+id);
    }

    @UseGuards(AccessTokenGuard)
    @Patch(':id/apply')
    markAsApplied(@Param('id') id: string) {
        return this.recommendationsService.markAsApplied(+id);
    }

    @UseGuards(AccessTokenGuard)
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.recommendationsService.remove(+id);
    }
}