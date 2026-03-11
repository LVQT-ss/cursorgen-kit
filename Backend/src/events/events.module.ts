import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
      imports: [
            EventEmitterModule.forRoot({
                  // Use wildcard for namespaced events (e.g., 'order.*')
                  wildcard: false,
                  // Max listeners per event (prevent memory leaks)
                  maxListeners: 10,
                  // Throw on errors in listeners (dev safety)
                  verboseMemoryLeak: true,
            }),
      ],
})
export class EventsModule { }
