import { app } from '../../../schema';
import { radicalCatalog } from '../domain/catalog';

export const init = app.init(({ db }) => {
  for (const radical of radicalCatalog) {
    db.radicals.insert(radical);
  }
});
