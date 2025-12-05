// GraphQL resolver mapping Query/Mutation ไปยัง CardsService
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import type {
  CardFilterInput,
  CreateCardInput,
  UpdateCardInput,
} from '../graphql';
import { CardsService } from './cards.service';
import { CardFilterInputDto } from './dto/card-filter.input';
import { CreateCardInputDto } from './dto/create-card.input';
import { UpdateCardInputDto } from './dto/update-card.input';

@Resolver('Card')
export class CardsResolver {
  constructor(private readonly cardsService: CardsService) {}

  @Query('cards')
  async cards(
    @Args('filter', { nullable: true }) filter?: CardFilterInput,
  ): Promise<any[]> {
    const dto: CardFilterInputDto = {
      name: filter?.name ?? undefined,
      type: filter?.type ?? undefined,
      rarity: filter?.rarity ?? undefined,
    };

    return this.cardsService.findAll(dto);
  }

  @Query('card')
  async card(@Args('id') id: string): Promise<any> {
    return this.cardsService.findOne(id);
  }

  @Mutation('createCard')
  async createCard(
    @Args('input') input: CreateCardInput,
  ): Promise<any> {
    const dto: CreateCardInputDto = {
      name: input.name,
      description: input.description ?? undefined,
      type: input.type,
      cost: input.cost,
      rarity: input.rarity ?? 'COMMON',
    };

    return this.cardsService.create(dto);
  }

  @Mutation('updateCard')
  async updateCard(
    @Args('id') id: string,
    @Args('input') input: UpdateCardInput,
  ): Promise<any> {
    const dto: UpdateCardInputDto = {
      name: input.name ?? undefined,
      description: input.description ?? undefined,
      type: input.type ?? undefined,
      cost: input.cost ?? undefined,
      rarity: input.rarity ?? undefined,
    };

    return this.cardsService.update(id, dto);
  }

  @Mutation('deleteCard')
  async deleteCard(@Args('id') id: string): Promise<boolean> {
    return this.cardsService.delete(id);
  }
}
