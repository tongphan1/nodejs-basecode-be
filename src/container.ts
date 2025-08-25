import { container } from 'tsyringe';
import { OrderService } from './services/order.service';

// register service
container.register<OrderService>(OrderService, {
    useClass: OrderService
});
