import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { CloseFriendDto } from "@some/contracts";
import { CloseFriendsRepository } from "./close-friends.repository.js";

@Injectable()
export class CloseFriendsService {
  constructor(private readonly closeFriends: CloseFriendsRepository) {}

  list(me: string): Promise<CloseFriendDto[]> {
    return this.closeFriends.list(me);
  }

  async add(me: string, friendId: string): Promise<void> {
    if (friendId === me) throw new BadRequestException("cannot_add_self");
    if (!(await this.closeFriends.userExists(friendId))) throw new NotFoundException();
    await this.closeFriends.add(me, friendId);
  }

  remove(me: string, friendId: string): Promise<void> {
    return this.closeFriends.remove(me, friendId);
  }
}
